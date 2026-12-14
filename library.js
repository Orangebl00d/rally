const MOVES = {
  "march": {
    "name": "March or walk",
    "area": "Full body",
    "gear": "None",
    "dose": "3 min",
    "note": "Start at an easy pace and gradually build to a brisk walk.",
    "steps": [
      "Stand tall with room to walk, or march in place.",
      "Lift one foot at a time, letting your arms swing naturally.",
      "Land softly under your hips and build speed a little at a time."
    ],
    "tip": "Short, relaxed steps work well in a small space.",
    "url": "https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/",
    "side": null
  },
  "step": {
    "name": "Side steps",
    "area": "Hips & legs",
    "gear": "None",
    "dose": "1 min",
    "note": "Take two steps each way. Keep your knees soft and feet facing forward.",
    "steps": [
      "Stand with your feet hip-width apart and clear space on both sides.",
      "Step to the right, bring the left foot in and repeat once more.",
      "Take two steps back to the left. Keep alternating directions."
    ],
    "tip": "Leave a little space between your feet after each step.",
    "url": "https://www.nhs.uk/live-well/exercise/balance-exercises/",
    "side": null
  },
  "arms": {
    "name": "March with arm swings",
    "area": "Full body",
    "gear": "None",
    "dose": "1 min",
    "note": "Swing the opposite arm forward with each step. Keep your hands relaxed.",
    "steps": [
      "Stand tall with elbows slightly bent and shoulders loose.",
      "Lift your left knee as your right arm swings forward.",
      "Lower your foot and switch sides in a steady rhythm."
    ],
    "tip": "Keep the swings small enough that your shoulders stay relaxed.",
    "url": "https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/",
    "side": null
  },
  "walk": {
    "name": "Easy walk",
    "area": "Full body",
    "gear": "None",
    "dose": "3 min",
    "note": "Gradually slow your pace and let your shoulders relax.",
    "steps": [
      "If you are on the floor, stand slowly with support as needed.",
      "Walk comfortably around the room or step in place.",
      "Shorten your stride and slow down until your breathing feels easy."
    ],
    "tip": "Take extra time if you still feel winded when the timer ends.",
    "url": "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down",
    "side": null
  },
  "squat": {
    "name": "Chair squat",
    "area": "Hips & legs",
    "gear": "Chair",
    "dose": "8–10 reps",
    "note": "Tap a sturdy chair with your hips, then stand. Keep both heels down.",
    "steps": [
      "Brace a sturdy chair against a wall. Stand just in front of it, feet hip-width apart.",
      "Send your hips back and bend your knees until you lightly touch the seat.",
      "Press both feet into the floor and stand tall."
    ],
    "tip": "For an easier version, sit fully before standing back up.",
    "url": "https://connect.mayoclinic.org/blog/living-with-mild-cognitive-impairment-mci/newsfeed-post/the-best-exercise-for-strong-legs/",
    "side": null
  },
  "split": {
    "name": "Supported split squat",
    "area": "Hips & legs",
    "gear": "Counter",
    "dose": "4–5 per side",
    "note": "Hold a counter. Bend both knees a little, then stand with the front heel down.",
    "steps": [
      "Hold a counter. Step one foot back, keeping your feet hip-width apart.",
      "Keep your torso tall and lower your back knee a few inches toward the floor.",
      "Press through the front foot to rise. Finish your reps before switching sides."
    ],
    "tip": "Start with a shallow bend and use the counter for balance.",
    "url": "https://www.physitrack.com/en-ca/exercise-library/how-to-perform-the-static-lunges-exercise",
    "side": "foot forward"
  },
  "push": {
    "name": "Incline push-up",
    "area": "Chest & arms",
    "gear": "Counter or wall",
    "dose": "6–10 reps",
    "note": "Keep your body straight as you bring your chest toward your hands.",
    "steps": [
      "Place hands slightly wider than your shoulders on a solid counter or wall.",
      "Step back. Bend your elbows slightly back and lower your chest between your hands.",
      "Press through your palms to return, moving your shoulders and hips together."
    ],
    "tip": "Start at a wall. Move to a counter when the wall feels easy.",
    "url": "https://www.nhs.uk/live-well/exercise/strength-exercises/",
    "side": null
  },
  "calf": {
    "name": "Calf raise",
    "area": "Calves & ankles",
    "gear": "Counter",
    "dose": "10–12 reps",
    "note": "Hold the counter, rise onto both forefeet and lower your heels slowly.",
    "steps": [
      "Stand with your feet hip-width apart, hands resting lightly on the counter.",
      "Lift both heels together, keeping your weight even across your forefeet.",
      "Pause briefly at the top, then ease your heels back to the floor."
    ],
    "tip": "Use a smaller lift if your ankles start to roll outward.",
    "url": "https://www.nhs.uk/live-well/exercise/strength-exercises/",
    "side": null
  },
  "row": {
    "name": "Self-resisted row",
    "area": "Back & arms",
    "gear": "None",
    "dose": "4–5 per side",
    "note": "Pull your elbow toward your ribs as your other hand gently resists the forearm.",
    "steps": [
      "Reach one arm forward. Place your other hand on that forearm just above the wrist.",
      "Draw the elbow back by your ribs while the other hand presses gently forward.",
      "Reach forward again under control. Switch arms at the cue."
    ],
    "tip": "Use only enough pressure to feel the pull without twisting your chest.",
    "url": null,
    "side": "arm pulls"
  },
  "bridge": {
    "name": "Glute bridge",
    "area": "Hips & core",
    "gear": "Floor",
    "dose": "8–10 reps",
    "note": "Press through both feet. Lift your hips without arching your lower back.",
    "steps": [
      "Lie on your back with knees bent, feet flat and arms by your sides.",
      "Press down through your feet and lift your hips until shoulders, hips and knees line up.",
      "Pause, then gently lower your hips all the way to the floor."
    ],
    "tip": "Stop the lift early if your lower back starts to arch.",
    "url": "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851",
    "side": null
  },
  "bird": {
    "name": "Bird dog",
    "area": "Back & core",
    "gear": "Floor",
    "dose": "4 per side",
    "note": "Reach one arm and the opposite leg long. Keep hips level and alternate sides.",
    "steps": [
      "Start on hands and knees, wrists under shoulders and knees under hips.",
      "Reach one arm forward and the opposite leg back, keeping your trunk steady.",
      "Bring your hand and knee back to the floor. Repeat on the other side."
    ],
    "tip": "Start by sliding one foot back while both hands stay down.",
    "url": "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851",
    "side": null
  },
  "plank": {
    "name": "Bent-knee side plank",
    "area": "Core & hips",
    "gear": "Floor",
    "dose": "10–15 sec per side",
    "note": "Stack shoulder over elbow. Lift your hips for 10–15 seconds, then rest.",
    "steps": [
      "Lie on one side with knees bent and stacked, bottom elbow directly under your shoulder.",
      "Press through your forearm and knees. Lift your hips in line with shoulders and knees.",
      "Breathe through the hold, lower your hips and rest until the side change."
    ],
    "tip": "Shorten the hold if you start to sag or hold your breath.",
    "url": "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851",
    "side": "side down"
  },
  "rock": {
    "name": "Child Rocker",
    "area": "Hips & ankles",
    "gear": "Floor",
    "dose": "Up to 40 sec",
    "note": "Rock gently toward your heels and back. Use step-back taps if kneeling hurts.",
    "steps": [
      "Start on hands and knees. Angle knees slightly out and bring big toes close together.",
      "Keep your shins and the tops of your feet down as your hips ease toward your heels.",
      "Rock forward to the start. Repeat within a smooth, comfortable range."
    ],
    "tip": "Try a rolled towel under your ankles for support.",
    "url": "https://www.goatamovement.com/childrocker",
    "side": null
  },
  "hip": {
    "name": "Hip Series hold",
    "area": "Hips & core",
    "gear": "Floor",
    "dose": "Up to 20 sec per side",
    "note": "Face the front thigh. Lift the rear leg only as far as comfortable and hold.",
    "steps": [
      "Kneel with one knee forward, shin angled in and a hand on each side of that leg.",
      "Cross the rear leg behind you. Face your front thigh and gently lift the rear leg.",
      "Hold only while comfortable. Lower slowly, uncross and change sides at the cue."
    ],
    "tip": "Optional in round 2 only if round 1 felt smooth and pain-free. Use step-back taps if needed.",
    "url": "https://www.goatamovement.com/hipseries",
    "side": "knee forward"
  },
  "ankle": {
    "name": "Ankle rocks",
    "area": "Calves & ankles",
    "gear": "Wall",
    "dose": "20 sec per side",
    "note": "Guide the front knee toward the wall over your toes. Keep that heel down.",
    "steps": [
      "Face a wall with hands on it. Set one foot a few inches from the wall and one behind.",
      "Bend the front knee toward the wall in line with your middle toes.",
      "Rock back before your heel lifts. Repeat, then switch feet at the cue."
    ],
    "tip": "Move your foot closer to the wall to reduce the range.",
    "url": "https://na.physitrack.com/home-exercise-video/knee-to-wall---ankle-dorsiflexion",
    "side": "foot forward"
  },
  "gate": {
    "name": "Hip openers",
    "area": "Hips & legs",
    "gear": "Counter",
    "dose": "20 sec per side",
    "note": "Hold a counter. Raise a bent knee, open it gently out to the side and return.",
    "steps": [
      "Stand tall with a hand on a counter and your weight on the supporting leg.",
      "Lift the other knee in front of you and guide it out to the side in a small arc.",
      "Bring the knee forward and lower the foot. Repeat on that side until the cue."
    ],
    "tip": "Keep the knee low enough that your torso stays upright.",
    "url": "https://www.acefitness.org/resources/everyone/exercise-library/201/standing-gate-openers-frankensteins/",
    "side": "knee lifts"
  },
  "side": {
    "name": "Side shifts",
    "area": "Hips & legs",
    "gear": "None",
    "dose": "40 sec",
    "note": "Stand wide and shift your hips back over one bent knee, then the other.",
    "steps": [
      "Stand with feet a little wider than your shoulders and both heels down.",
      "Shift toward one foot, bending that knee slightly as your hips move back.",
      "Press through that foot to return to center, then shift the other way."
    ],
    "tip": "Keep the shift shallow and let the bent knee follow your toes.",
    "url": "https://us.physitrack.com/home-exercise-video/weight-shifts-in-standing---version-2",
    "side": null
  },
  "hinge": {
    "name": "Hip hinges",
    "area": "Hips & legs",
    "gear": "None",
    "dose": "40 sec",
    "note": "Soften your knees, push your hips back with a long spine and stand tall.",
    "steps": [
      "Stand with feet hip-width apart and let your arms hang loosely.",
      "Bend your knees slightly. Send your hips back as your chest tips forward.",
      "Press through both feet and bring the hips forward to stand tall."
    ],
    "tip": "Try reaching your hips toward a wall a few inches behind you.",
    "url": "https://www.hingehealth.com/resources/articles/hip-hinge/",
    "side": null
  },
  "balance": {
    "name": "Single-leg balance",
    "area": "Feet & balance",
    "gear": "Counter",
    "dose": "20 sec per side",
    "note": "Lift one foot slightly. Keep fingertips on a counter for support as needed.",
    "steps": [
      "Stand beside a solid counter. Look at a steady point in front of you.",
      "Shift your weight to the named foot and lift the other foot just off the floor.",
      "Set the foot down whenever needed. Change sides at the cue."
    ],
    "tip": "Leave the free toes lightly on the floor for extra balance.",
    "url": "https://www.nhs.uk/live-well/exercise/balance-exercises/",
    "side": "foot planted"
  },
  "circles": {
    "name": "Arm circles",
    "area": "Shoulders",
    "gear": "None",
    "dose": "20 sec each way",
    "note": "Make small, easy circles. Relax your shoulders and reverse at the cue.",
    "steps": [
      "Stand tall with arms out to the sides at a comfortable height.",
      "Trace small circles forward with both hands, keeping elbows soft.",
      "Reverse the circles at the cue, then lower both arms slowly."
    ],
    "tip": "Lower your arms a few inches if your shoulders start to shrug.",
    "url": null,
    "side": "direction"
  },
  "forearm": {
    "name": "Forearm turns",
    "area": "Forearms",
    "gear": "None",
    "dose": "40 sec",
    "note": "Keep your elbows by your ribs. Slowly turn both palms up, then down.",
    "steps": [
      "Stand tall with elbows bent at right angles and thumbs pointing up.",
      "Turn both forearms until your palms face up, keeping your wrists straight.",
      "Turn palms down, then repeat slowly through a comfortable range."
    ],
    "tip": "Keep your fingers loose as you turn.",
    "url": "https://www.fhft.nhs.uk/patients-and-visitors/patient-information-library/elbow-wrist-and-hand",
    "side": null
  },
  "slides": {
    "name": "Wall slides",
    "area": "Shoulders",
    "gear": "Wall",
    "dose": "40 sec",
    "note": "Slide both forearms up and down the wall without shrugging or arching your back.",
    "steps": [
      "Face a wall. Set both forearms against it, shoulder-width apart with hands pointing up.",
      "Press lightly into the wall and slide your forearms up as far as feels easy.",
      "Slide down to the starting height, keeping your forearms parallel."
    ],
    "tip": "Use a shorter slide if your ribs start to lift.",
    "url": "https://na.physitrack.com/home-exercise-video/forearm-wall-slides",
    "side": null
  },
  "reach": {
    "name": "Wall presses",
    "area": "Shoulders & back",
    "gear": "Wall",
    "dose": "40 sec",
    "note": "Keep arms straight. Let your chest sink slightly, then push the wall away.",
    "steps": [
      "Place palms on a wall at shoulder height and step back a little.",
      "With arms straight, let your shoulder blades move together as your chest edges forward.",
      "Press into the wall until the shoulder blades spread apart. Repeat slowly."
    ],
    "tip": "Keep the movement small and your neck relaxed.",
    "url": "https://ca.physitrack.com/home-exercise-video/scapula-protraction-against-wall",
    "side": null
  },
  "turn": {
    "name": "Seated turns",
    "area": "Upper back",
    "gear": "Chair",
    "dose": "40 sec",
    "note": "Sit tall with arms crossed. Keep your hips still as you turn your chest both ways.",
    "steps": [
      "Sit on a firm chair, feet flat and arms crossed over your chest.",
      "Turn your chest gently to one side, keeping both hips on the seat.",
      "Come back through center and repeat to the other side."
    ],
    "tip": "Look where your chest points so your neck turns with you.",
    "url": "https://www.nhs.uk/live-well/exercise/sitting-exercises/",
    "side": null
  },
  "swing": {
    "name": "Shadow strokes",
    "area": "Full body",
    "gear": "None",
    "dose": "40 sec",
    "note": "Alternate slow forehands and backhands without a racket. Let your feet pivot.",
    "steps": [
      "Clear space on both sides. Stand with soft knees and hands in front of you.",
      "Turn your shoulders and trace a slow forehand, letting the trailing foot pivot.",
      "Return to your ready stance. Trace a backhand and continue alternating."
    ],
    "tip": "Use short, smooth swings at a comfortable speed.",
    "url": null,
    "side": null
  },
  "arch": {
    "name": "Seated arch lifts",
    "area": "Feet & ankles",
    "gear": "Chair",
    "dose": "20 sec per side",
    "note": "Lift the arch slightly, keeping toes long and heel down. Relax and repeat.",
    "steps": [
      "Sit on a sturdy chair with both feet flat and knees over your ankles.",
      "Gently draw the ball of one foot toward its heel until the arch rises slightly.",
      "Relax the arch back down. Repeat with the same foot until the cue."
    ],
    "tip": "Keep the big toe and little toe on the floor without curling them.",
    "url": "https://us.physitrack.com/home-exercise-video/metatarsal-doming",
    "side": "foot"
  },
  "clock": {
    "name": "Clock taps",
    "area": "Feet & balance",
    "gear": "Counter",
    "dose": "20 sec per side",
    "note": "Hold a counter. Tap your free foot in front, to the side and behind you.",
    "steps": [
      "Stand at a counter with your weight on the named foot and that knee slightly bent.",
      "Tap the other toes ahead, out to the side and behind, coming back between taps.",
      "Return both feet to the floor. Repeat until the cue to swap your standing foot."
    ],
    "tip": "Use short reaches so you can stay centered over the supporting foot.",
    "url": "https://www.kingstonandrichmond.nhs.uk/patients-and-families/patient-leaflets/home-exercise-programme-falls-prevention",
    "side": "foot planted"
  },
  "pivot": {
    "name": "Standing pivots",
    "area": "Hips & core",
    "gear": "None",
    "dose": "40 sec",
    "note": "Turn hips and chest together as your trailing heel lifts. Alternate sides.",
    "steps": [
      "Stand with feet shoulder-width apart and knees soft. Keep your hands near your chest.",
      "Shift weight to the left, turn left and let your right heel rise as your foot pivots.",
      "Return to center, lower the heel and repeat to the right."
    ],
    "tip": "Keep turns small and let your feet move with your knees.",
    "url": null,
    "side": null
  },
  "tap": {
    "name": "Step-back taps",
    "area": "Hips & legs",
    "gear": "Counter",
    "dose": "40 sec",
    "note": "Stand tall. Reach one foot back for a light toe tap, return and alternate.",
    "steps": [
      "Stand facing a counter, feet hip-width apart. Rest your hands on it for support.",
      "Keep your weight on one foot and touch the other toes lightly behind you.",
      "Bring the foot back under your hips, then tap back with the other foot."
    ],
    "tip": "Use this standing option whenever kneeling feels uncomfortable.",
    "url": null,
    "side": null
  }
};
