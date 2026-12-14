// Added movements use the same schema and viewer as the original library.
const bandGuide='https://www.aces.edu/blog/topics/for-you/stronger-every-move-resistance-band-exercises/';
const swingGuide='https://www.acefitness.org/continuing-education/certified/january-2025/8788/the-ace-do-it-better-series-the-two-handed-kettlebell-swing/';
function exercise(id,name,area,gear,dose,note,steps,tip,side=null,url=null){
  MOVES[id]={name,area,gear,dose,note,steps,tip,side,url};
}
exercise('goblet','Goblet squat','Legs & core','Kettlebell','4 reps',
  'Keep the bell close to your chest. Lower with control and push the floor away.',
  ['Stand with feet about shoulder-width apart. Hold the bell securely by the horns at chest height.',
   'Brace gently. Bend your knees and hips together, letting the knees track over your toes.',
   'Keep your heels down. Stand tall and reset your breath between reps.'],
  'Only use a bell you can bring to your chest and set down under control. Choose the chair squat when needed.');
exercise('floorPush','Push-up','Chest & arms','Floor','6 reps',
  'Lower your chest and hips together. Press up without letting your lower back sag.',
  ['Plant hands just outside shoulder width. Step back onto your toes.',
   'Squeeze your glutes and bend your elbows slightly back as you lower.',
   'Press the floor away until your arms straighten. Keep a straight line from head to heels.'],
  'Keep two or three good reps in reserve. Choose the incline version when form slips.');
exercise('kbSwing','Two-hand swing','Hips & back','Kettlebell','5 swings',
  'Drive through your hips. Let the bell float, then hinge as it comes back. Stop when speed drops.',
  ['Clear space. Start with the bell a short step ahead, hinge and grip the handle with both hands.',
   'Hike it high between your legs. Stand powerfully through the hips and let the bell float to chest height or lower.',
   'Wait for the bell to fall before hinging again. After your final backswing, guide the bell back to the floor.'],
  'The loop shows the swing itself. Use a familiar load and leave plenty of room. Choose unloaded hinges if you feel rushed.',null,swingGuide);
exercise('fullPlank','Side plank','Core & hips','Floor','15 sec per side',
  'Stack your shoulder over your elbow. Lift the hips and hold a straight line while breathing.',
  ['Lie on your side, forearm down, elbow below shoulder. Straighten your legs and stack your feet.',
   'Press through your forearm and the edge of the bottom foot. Lift your hips until your body is straight.',
   'Keep your chest facing forward. Lower slowly before turning over.'],
  'End the hold as soon as your hips start to drop. The bent-knee version is available under Easier.','side down');
exercise('carry','Suitcase carry','Core & grip','Kettlebell','15 sec per side',
  'Carry one bell at your side. Take small, quiet steps and keep both shoulders level.',
  ['Stand beside the bell. Hinge, brace and stand up with a firm grip in one hand.',
   'Walk in a clear space or march in place. Keep your torso upright and the weight clear of your leg.',
   'Stop moving, set the bell down with a controlled hinge, then change hands.'],
  'This single-bell carry replaces a two-bell farmer carry. Pick a load you can hold without leaning.','hand carries');
exercise('ninety','90/90 hip switches','Hips','Floor','3 per side',
  'Keep your feet apart and turn both knees together. Stay within an easy range.',
  ['Sit with feet wider than your hips, knees bent and hands behind you for support.',
   'Let your knees tip to one side, aiming for a right angle at each knee. Keep your chest tall.',
   'Bring your knees through center and ease to the other side. One turn counts as one rep on that side.'],
  'Do not force either knee down. Lean back a little more to shorten the range.');
exercise('cossack','Cossack squat','Hips & legs','None','3 per side',
  'Sit toward one heel and keep that foot planted. Let the opposite toes lift as needed.',
  ['Start in a wide stance, toes turned out slightly and hands in front for balance.',
   'Move your hips back over one leg. Let the other leg straighten and keep both heels down.',
   'Press through the bent leg to stand, then alternate. Use only the depth you can control.'],
  'Start shallow on a heavy padel day. Avoid dropping into the bottom position.');
exercise('airplane','Hip airplane','Hips & balance','Counter','3 per side',
  'Hinge on one leg with light support. Open and close the hips over a soft standing knee.',
  ['Rest one hand on a sturdy support and balance on the indicated foot.',
   'Hinge forward, extending the free leg behind you. Keep your standing knee over your foot.',
   'Slowly turn your pelvis open and back toward the floor. Keep your chest and hips moving together.'],
  'A small turn with a steady foot is plenty. Use the counter throughout.','foot planted');
exercise('bandRow','Band row','Back & arms','Long band','8 reps',
  'Stay hinged and bring both elbows toward your ribs. Control the return.',
  ['Check the band for damage. Pin the middle under both shoes and take an even grip on the two ends.',
   'Bend your knees slightly and push your hips back. Start with arms long and a steady back.',
   'Draw your elbows behind you, then let your arms straighten slowly without losing your stance.'],
  'Use a long band that fits the motion. Choose Easier for a self-resisted row if you only have a mini loop.',null,bandGuide);
exercise('pike','Pike push-up','Shoulders & arms','Floor','3 reps',
  'Keep hips high. Bend your elbows and move your head slightly forward and down, then press away.',
  ['Start on hands and feet with hips high like an inverted V. Soften your knees if needed.',
   'Bend your elbows back and lower your head toward a point just ahead of your hands.',
   'Stop before your head touches down. Push through your palms and return to the start.'],
  'Keep your neck relaxed and start with a short range. Choose incline push-ups if needed.');
exercise('pullApart','Band pull-apart','Shoulders & back','Long band','8 reps',
  'Keep your ribs down, arms long and shoulders relaxed. Stretch the band across your chest.',
  ['Inspect a long, light band. Grip it with hands apart and arms out in front at chest height.',
   'Sweep your hands apart, drawing shoulder blades together without shrugging.',
   'Return slowly until arms are in front. Keep control of the band throughout.'],
  'Use a wider grip for less resistance. With no suitable band, choose wall slides.',null,bandGuide);
exercise('hollow','Hollow hold','Core','Floor','15 sec',
  'Keep your lower back gently against the floor and breathe. Lower if your back starts to arch.',
  ['Lie on your back with bent knees and arms by your sides. Lift your feet.',
   'Exhale, draw your ribs down and gently lift your shoulder blades. Reach your hands toward your feet.',
   'Keep the knees bent and hold without pulling your neck forward. Lower slowly.'],
  'Bring knees closer to the chest to shorten the lever. Use bird dog if your neck feels strained.');
exercise('bear','Bear crawl','Core & shoulders','Floor','2 trips',
  'Hover the knees low. Take small opposite hand and foot steps forward, then back.',
  ['Start on hands and knees with toes tucked. Lift the knees just clear of the floor.',
   'Move one hand and the opposite foot forward together. Repeat on the other side.',
   'Reverse the steps to return. Two steps forward and two back make one trip.'],
  'Keep hips level. Lower your knees to rest as soon as your back starts to sway.');
exercise('lateral','Lateral lunge','Hips & legs','None','4 per side',
  'Step out and sit back over the stepping leg. Push off to center and alternate.',
  ['Stand tall with feet under your hips and space to both sides.',
   'Step wide, bend the stepping knee and send your hips back. Keep both feet flat and the other leg long.',
   'Push through the stepping foot to come back to standing, then repeat on the other side.'],
  'Choose a step width that lets you control the return without twisting your knee.');
exercise('bound','Lateral bound','Legs & balance','None','3 per side',
  'Make a small sideways hop. Land softly, settle your balance and only then go back.',
  ['Use a clear, non-slip surface. Soften the knees and shift your weight to one foot.',
   'Push gently sideways and land on the opposite leg with your hip and knee bent.',
   'Hold the landing steady before reversing. Stop if you cannot land quietly.'],
  'Choose side steps when your legs are tired or you have a demanding match coming up.');
exercise('twistLunge','Rotational lunge','Hips & core','None','3 per side',
  'Step back, turn your chest toward the front thigh and unwind before standing.',
  ['Stand tall with hands together in front of your chest. Step back onto the ball of one foot.',
   'Lower through both knees and turn your chest gently toward the front leg. Keep the front foot planted.',
   'Return to center and press through your front foot to stand. Alternate legs.'],
  'Turn through your upper back. Shorten the lunge before adding more rotation.');
exercise('squatReach','Deep squat reach','Hips & upper back','None','3 per side',
  'Sit into a comfortable squat and turn your chest as one hand reaches up. Alternate sides.',
  ['Plant your feet a little wider than hip width with toes turned slightly out.',
   'Lower into a squat you can hold with heels down. Reach one arm up as your chest turns.',
   'Bring your hand back down and repeat to the other side. Stand up between turns if needed.'],
  'Keep the reach comfortable and the knees in line with your feet.');
exercise('deadlift','Kettlebell deadlift','Hips & back','Kettlebell','5 reps',
  'Keep the bell between your feet. Hinge, brace and push through the floor to stand tall.',
  ['Stand over the bell with the handle centered between your feet.',
   'Move hips back and bend knees to grip the handle with both hands. Brace with a long spine.',
   'Stand with arms long. Hinge to lower the bell to the floor and reset between reps.'],
  'Use a load you can lift and set down smoothly. Switch to unloaded hinges if you lose control.');
exercise('bulgarian','Bulgarian split squat','Legs & hips','Low bench','4 per side',
  'Rest your rear foot on a stable low support. Lower slowly and push through the front foot.',
  ['Stand facing away from a sturdy, low bench secured against movement. Use bodyweight only.',
   'Rest the rear foot on the bench. Bend the front knee and lower the rear knee toward the floor.',
   'Keep the front foot planted and stand through that leg. Step down before switching sides.'],
  'Use a supported split squat if you lack a stable surface or your balance feels uncertain.','foot forward');
exercise('singleBridge','Single-leg bridge','Hips & core','Floor','5 per side',
  'Press through one foot and lift the hips without letting your pelvis tip.',
  ['Lie on your back with knees bent and feet planted. Keep the indicated foot down.',
   'Lift the other leg. Press through the planted foot until your hips line up with your shoulders and knee.',
   'Pause without arching your back. Lower your hips gently and repeat before switching legs.'],
  'Keep your ribs down. Return to two feet if your hips start to twist.','foot planted');
MOVES.hip.tip='Try this after a comfortable Child Rocker. Choose standing step-back taps if kneeling bothers you.';
MOVES.hip.dose='12 sec per side';
MOVES.rock.dose='6 rocks';
MOVES.march.dose=MOVES.walk.dose='1 min';
