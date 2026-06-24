// PulseFit Gym & Diet Application Logic

document.addEventListener('DOMContentLoaded', () => {
    // 1. Tab Switching
    const tabButtons = document.querySelectorAll('.nav-tab');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Set active button
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Set active tab content
            tabContents.forEach(content => {
                if (content.id === targetTab) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });

    // 2. Exercise Library Data
    const exercises = [
        { name: "Barbell Bench Press", muscle: "chest", desc: "The ultimate compound movement for building chest thickness and upper body pushing power.", form: "Keep feet flat on floor, retract shoulder blades, lower bar to mid-chest, and drive upwards." },
        { name: "Incline Dumbbell Press", muscle: "chest", desc: "Focuses on the clavicular (upper) head of the pectoralis major for a full upper chest look.", form: "Set incline bench to 30 degrees. Keep dumbbells at a 45-degree angle to protect shoulders." },
        { name: "Cable Crossovers", muscle: "chest", desc: "An isolation exercise that provides continuous tension on the chest muscles, focusing on the squeeze.", form: "Squeeze hands together in front of the body with a slight bend in elbows, control the negative." },
        { name: "Barbell Deadlift", muscle: "back", desc: "A fundamental compound lift that targets the entire posterior chain, including hamstrings, glutes, and lower/upper back.", form: "Hinge at the hips, keep flat spine, pull chest up, drive through legs and push hips forward at lockout." },
        { name: "Pull-Ups", muscle: "back", desc: "Excellent bodyweight compound movement that targets latissimus dorsi (lats) width.", form: "Hang from bar, pull shoulders down and back, pull chest to the bar leading with elbows." },
        { name: "Bent-Over Row", muscle: "back", desc: "Builds back thickness, targeting the rhomboids, latissimus dorsi, and posterior deltoids.", form: "Bend over at 45 degrees, keep spine neutral, pull barbell to lower chest/navel." },
        { name: "Barbell Back Squat", muscle: "legs", desc: "The king of leg development. Targets quadriceps, glutes, hamstrings, and core strength.", form: "Brace core, push hips back, descend until thighs are parallel to ground or lower, drive up through mid-foot." },
        { name: "Romanian Deadlift", muscle: "legs", desc: "Superb posterior chain exercise focusing on hamstrings and glutes stretching.", form: "Hold barbell at hips, push hips back, slide bar down thighs keeping back straight, squeeze glutes to rise." },
        { name: "Leg Press", muscle: "legs", desc: "A machine compound movement allowing for high quad and glute loading without spinal compression.", form: "Position feet shoulder-width, lower sled slowly until knees are at 90 degrees, press up without locking knees." },
        { name: "Overhead Press (OHP)", muscle: "shoulders", desc: "Standing shoulder press that targets anterior deltoids and builds overall raw shoulder power.", form: "Squeeze glutes and core, press barbell straight overhead, pulling head back slightly to clear the bar." },
        { name: "Dumbbell Lateral Raise", muscle: "shoulders", desc: "Isolates the lateral (side) deltoid, giving the shoulders a wider, capped appearance.", form: "Lean slightly forward, raise dumbbells to side up to shoulder height, leading with your elbows." },
        { name: "Face Pulls", muscle: "shoulders", desc: "Essential for shoulder health, targeting the rear delts and rotator cuffs.", form: "Pull cable rope towards nose, separating hands and flaring elbows back; squeeze rear delts." },
        { name: "Barbell Bicep Curl", muscle: "arms", desc: "The classic biceps builder, targeting both the short and long heads of the biceps.", form: "Keep elbows pinned to your sides, curl bar up using only biceps, control the descent." },
        { name: "Tricep Pushdowns", muscle: "arms", desc: "An isolation movement targeting the lateral and medial heads of the triceps.", form: "Use cable attachment, pin elbows, extend arms downward, squeeze triceps at the bottom." },
        { name: "Hanging Leg Raises", muscle: "arms", desc: "Core stability and abdominal builder, targeting the rectus abdominis and hip flexors.", form: "Hang from bar, raise legs straight or bend knees to chest without swinging, control descent." }
    ];

    // Render Exercise Directory
    const exerciseListOutput = document.getElementById('exercise-list-output');
    const searchInput = document.getElementById('exercise-search');
    const muscleFilter = document.getElementById('muscle-filter');

    function renderExercises(filteredList) {
        if (!exerciseListOutput) return;
        exerciseListOutput.innerHTML = '';

        if (filteredList.length === 0) {
            exerciseListOutput.innerHTML = '<p class="placeholder-text" style="grid-column: 1/-1;">No exercises match your search query.</p>';
            return;
        }

        filteredList.forEach(ex => {
            const card = document.createElement('div');
            card.className = 'exercise-card';
            card.innerHTML = `
                <div class="ex-card-header">
                    <h3 class="ex-card-title">${ex.name}</h3>
                    <span class="ex-card-tag">${ex.muscle}</span>
                </div>
                <p class="ex-card-desc">${ex.desc}</p>
                <div class="ex-card-form">
                    <h4>Pro Form Tip</h4>
                    <p>${ex.form}</p>
                </div>
            `;
            exerciseListOutput.appendChild(card);
        });
    }

    // Initial render
    renderExercises(exercises);

    // Search and Filter logic
    function filterExercises() {
        const query = searchInput.value.toLowerCase().trim();
        const category = muscleFilter.value;

        const filtered = exercises.filter(ex => {
            const matchesQuery = ex.name.toLowerCase().includes(query) || ex.desc.toLowerCase().includes(query);
            const matchesCategory = category === 'all' || ex.muscle === category;
            return matchesQuery && matchesCategory;
        });

        renderExercises(filtered);
    }

    if (searchInput && muscleFilter) {
        searchInput.addEventListener('input', filterExercises);
        muscleFilter.addEventListener('change', filterExercises);
    }

    // 3. Macro and Calorie Calculator
    const macroForm = document.getElementById('macro-form');
    const resultsPlaceholder = document.getElementById('results-placeholder');
    const mealPlanSection = document.getElementById('meal-plan-section');
    const mealSuggestions = document.getElementById('meal-suggestions');

    if (macroForm) {
        macroForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const gender = document.getElementById('gender').value;
            const age = parseFloat(document.getElementById('age').value);
            const weight = parseFloat(document.getElementById('weight').value);
            const height = parseFloat(document.getElementById('height').value);
            const activity = parseFloat(document.getElementById('activity').value);
            const goal = document.getElementById('fitness-goal').value;
            const split = document.getElementById('macro-split').value;

            // Mifflin-St Jeor BMR Equation
            let bmr;
            if (gender === 'male') {
                bmr = 10 * weight + 6.25 * height - 5 * age + 5;
            } else {
                bmr = 10 * weight + 6.25 * height - 5 * age - 161;
            }

            // TDEE
            const tdee = Math.round(bmr * activity);

            // Calorie Goal Adjustment
            let calorieGoal = tdee;
            if (goal === 'lose') {
                calorieGoal = tdee - 500;
            } else if (goal === 'gain') {
                calorieGoal = tdee + 400;
            }

            // Target split ratios (Carbs, Protein, Fat)
            let ratios = { carbs: 0.40, protein: 0.30, fat: 0.30 };
            if (split === 'high-protein') {
                ratios = { carbs: 0.35, protein: 0.40, fat: 0.25 };
            } else if (split === 'low-carb') {
                ratios = { carbs: 0.10, protein: 0.35, fat: 0.55 };
            }

            // Grams calculations
            const carbGrams = Math.round((calorieGoal * ratios.carbs) / 4);
            const proteinGrams = Math.round((calorieGoal * ratios.protein) / 4);
            const fatGrams = Math.round((calorieGoal * ratios.fat) / 9);

            // Update UI with targets
            resultsPlaceholder.innerHTML = `
                <div class="results-display">
                    <div class="tdee-box">
                        <span class="tdee-val">${calorieGoal} kcal</span>
                        <div class="tdee-label">Daily Calorie Target (${goal.toUpperCase()})</div>
                    </div>
                    <div class="macros-breakdown">
                        <div class="macro-item">
                            <div class="macro-meta">
                                <span class="macro-name">Carbohydrates <span>(${Math.round(ratios.carbs * 100)}%)</span></span>
                                <span class="macro-grams">${carbGrams}g</span>
                            </div>
                            <div class="macro-bar-outer">
                                <div class="macro-bar-inner" style="width: ${ratios.carbs * 100}%; background-color: var(--accent);"></div>
                            </div>
                        </div>
                        <div class="macro-item">
                            <div class="macro-meta">
                                <span class="macro-name">Protein <span>(${Math.round(ratios.protein * 100)}%)</span></span>
                                <span class="macro-grams">${proteinGrams}g</span>
                            </div>
                            <div class="macro-bar-outer">
                                <div class="macro-bar-inner" style="width: ${ratios.protein * 100}%; background-color: #38bdf8;"></div>
                            </div>
                        </div>
                        <div class="macro-item">
                            <div class="macro-meta">
                                <span class="macro-name">Fat <span>(${Math.round(ratios.fat * 100)}%)</span></span>
                                <span class="macro-grams">${fatGrams}g</span>
                            </div>
                            <div class="macro-bar-outer">
                                <div class="macro-bar-inner" style="width: ${ratios.fat * 100}%; background-color: #fb7185;"></div>
                            </div>
                        </div>
                    </div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary); text-align: center;">
                        Your estimated maintenance calories (TDEE): <strong>${tdee} kcal/day</strong>
                    </div>
                </div>
            `;

            // Generate Meal Recommendations
            mealPlanSection.style.display = 'block';
            generateMeals(calorieGoal, proteinGrams);
        });
    }

    function generateMeals(calories, proteinGrams) {
        if (!mealSuggestions) return;
        mealSuggestions.innerHTML = '';

        const mealsDatabase = {
            standard: [
                { time: "Breakfast (approx. 25% kcal)", name: "Protein Oatmeal with Berries", desc: "Oats cooked in water/milk, 1 scoop whey protein, 50g blueberries, 10g almonds." },
                { time: "Lunch (approx. 35% kcal)", name: "Grilled Chicken & Rice", desc: "Grilled chicken breast, basmati rice, steamed broccoli, 1 tsp olive oil." },
                { time: "Snack (approx. 15% kcal)", name: "Greek Yogurt & Fruit", desc: "Low fat Greek yogurt, sliced banana/apple, 1 tbsp honey." },
                { time: "Dinner (approx. 25% kcal)", name: "Pan-Seared Salmon & Sweet Potatoes", desc: "Salmon fillet, baked sweet potato wedges, side salad with light dressing." }
            ],
            lowCarb: [
                { time: "Breakfast", name: "Egg & Avocado Scramble", desc: "3 whole eggs scrambled in grass-fed butter, half an avocado, baby spinach." },
                { time: "Lunch", name: "Steak Salad Bowl", desc: "Seared beef strips, mixed leafy greens, walnuts, goat cheese, vinaigrette dressing." },
                { time: "Snack", name: "Whey Shake & Almonds", desc: "Protein shake with water, 30g almonds or macadamia nuts." },
                { time: "Dinner", name: "Baked Cod with Herb Butter", desc: "White fish fillet topped with garlic butter, served with roasted asparagus." }
            ]
        };

        const chosenList = proteinGrams > 150 ? mealsDatabase.standard : mealsDatabase.standard; // Add low-carb check if split chosen is low-carb
        const isLowCarb = document.getElementById('macro-split').value === 'low-carb';
        const finalMealList = isLowCarb ? mealsDatabase.lowCarb : mealsDatabase.standard;

        finalMealList.forEach(meal => {
            const div = document.createElement('div');
            div.className = 'meal-item';
            div.innerHTML = `
                <div class="meal-icon"><i class="fa-solid fa-utensils"></i></div>
                <div class="meal-details">
                    <span class="meal-time">${meal.time}</span>
                    <h3 class="meal-title">${meal.name}</h3>
                    <p class="meal-desc">${meal.desc}</p>
                </div>
            `;
            mealSuggestions.appendChild(div);
        });
    }

    // 4. Workout Routine Generator
    const workoutForm = document.getElementById('workout-form');
    const workoutPlanOutput = document.getElementById('workout-plan-output');

    const workoutDatabase = {
        ppl: {
            name: "Push, Pull, Legs Split",
            schedule: [
                { day: "Day 1", focus: "Push (Chest, Shoulders, Triceps)", exercises: [
                    { name: "Barbell Bench Press", sets: "4 sets x 6-8 reps" },
                    { name: "Overhead Press (OHP)", sets: "3 sets x 8-10 reps" },
                    { name: "Incline Dumbbell Press", sets: "3 sets x 10-12 reps" },
                    { name: "Dumbbell Lateral Raise", sets: "4 sets x 12-15 reps" },
                    { name: "Tricep Pushdowns", sets: "3 sets x 12-15 reps" }
                ]},
                { day: "Day 2", focus: "Pull (Back, Biceps)", exercises: [
                    { name: "Barbell Deadlift", sets: "3 sets x 5 reps" },
                    { name: "Pull-Ups", sets: "3 sets x max reps" },
                    { name: "Bent-Over Row", sets: "3 sets x 8-10 reps" },
                    { name: "Face Pulls", sets: "3 sets x 15 reps" },
                    { name: "Barbell Bicep Curl", sets: "3 sets x 10-12 reps" }
                ]},
                { day: "Day 3", focus: "Legs (Quads, Hamstrings, Calves)", exercises: [
                    { name: "Barbell Back Squat", sets: "4 sets x 6-8 reps" },
                    { name: "Romanian Deadlift", sets: "3 sets x 8-10 reps" },
                    { name: "Leg Press", sets: "3 sets x 10-12 reps" },
                    { name: "Hanging Leg Raises", sets: "3 sets x 12-15 reps" }
                ]},
                { day: "Day 4", focus: "Rest", exercises: [{ name: "Active Recovery (Cardio, Stretching)", sets: "30-45 mins" }]},
                { day: "Day 5", focus: "Push / Pull (Hypertrophy)", exercises: [
                    { name: "Incline Bench Press", sets: "3 sets x 8-10 reps" },
                    { name: "Lat Pulldowns", sets: "3 sets x 10-12 reps" },
                    { name: "Cable Crossovers", sets: "3 sets x 12-15 reps" },
                    { name: "Dumbbell Hammer Curl", sets: "3 sets x 12 reps" }
                ]}
            ]
        },
        'upper-lower': {
            name: "Upper / Lower Split",
            schedule: [
                { day: "Day 1", focus: "Upper Body (Power)", exercises: [
                    { name: "Barbell Bench Press", sets: "4 sets x 5 reps" },
                    { name: "Bent-Over Row", sets: "4 sets x 5 reps" },
                    { name: "Overhead Press (OHP)", sets: "3 sets x 6 reps" },
                    { name: "Pull-Ups", sets: "3 sets x 8-10 reps" }
                ]},
                { day: "Day 2", focus: "Lower Body (Power)", exercises: [
                    { name: "Barbell Back Squat", sets: "4 sets x 5 reps" },
                    { name: "Romanian Deadlift", sets: "3 sets x 8 reps" },
                    { name: "Leg Press", sets: "3 sets x 10 reps" },
                    { name: "Calf Raises", sets: "4 sets x 12 reps" }
                ]},
                { day: "Day 3", focus: "Rest / Active Recovery", exercises: [{ name: "Stretching & Core work", sets: "20-30 mins" }]},
                { day: "Day 4", focus: "Upper Body (Hypertrophy)", exercises: [
                    { name: "Incline Dumbbell Press", sets: "3 sets x 10-12 reps" },
                    { name: "Cable Crossovers", sets: "3 sets x 12-15 reps" },
                    { name: "Lat Pulldowns", sets: "3 sets x 10-12 reps" },
                    { name: "Bicep & Tricep superset", sets: "3 sets x 12 reps" }
                ]},
                { day: "Day 5", focus: "Lower Body (Hypertrophy)", exercises: [
                    { name: "Leg Press (High Volume)", sets: "3 sets x 12-15 reps" },
                    { name: "Lying Leg Curl", sets: "3 sets x 12 reps" },
                    { name: "Hanging Leg Raises", sets: "3 sets x 15 reps" }
                ]}
            ]
        },
        fullbody: {
            name: "Full Body Routine",
            schedule: [
                { day: "Day 1", focus: "Full Body A", exercises: [
                    { name: "Barbell Back Squat", sets: "3 sets x 6-8 reps" },
                    { name: "Barbell Bench Press", sets: "3 sets x 6-8 reps" },
                    { name: "Bent-Over Row", sets: "3 sets x 8-10 reps" },
                    { name: "Dumbbell Lateral Raise", sets: "3 sets x 12-15 reps" }
                ]},
                { day: "Day 2", focus: "Rest", exercises: [{ name: "Mobility & Stretching", sets: "20 mins" }]},
                { day: "Day 3", focus: "Full Body B", exercises: [
                    { name: "Barbell Deadlift", sets: "3 sets x 5 reps" },
                    { name: "Overhead Press (OHP)", sets: "3 sets x 8-10 reps" },
                    { name: "Pull-Ups", sets: "3 sets x 8-10 reps" },
                    { name: "Leg Press", sets: "3 sets x 10-12 reps" }
                ]},
                { day: "Day 4", focus: "Rest", exercises: [{ name: "Mobility & Stretching", sets: "20 mins" }]},
                { day: "Day 5", focus: "Full Body C", exercises: [
                    { name: "Romanian Deadlift", sets: "3 sets x 10 reps" },
                    { name: "Incline Bench Press", sets: "3 sets x 10 reps" },
                    { name: "Lat Pulldowns", sets: "3 sets x 10-12 reps" },
                    { name: "Bicep Curls", sets: "3 sets x 12 reps" }
                ]}
            ]
        }
    };

    if (workoutForm) {
        workoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const experience = document.getElementById('workout-experience').value;
            const split = document.getElementById('workout-split').value;
            const days = parseInt(document.getElementById('workout-days').value);

            const routine = workoutDatabase[split];
            
            if (!routine) return;

            workoutPlanOutput.innerHTML = '';

            const header = document.createElement('div');
            header.style.marginBottom = '1.5rem';
            header.innerHTML = `
                <h3 style="font-family: var(--font-heading); color: var(--accent); font-size: 1.25rem;">
                    ${routine.name} (${experience.toUpperCase()} LEVEL)
                </h3>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">
                    Perform exercises in order. REST 90-120 seconds between sets for compound movements.
                </p>
            `;
            workoutPlanOutput.appendChild(header);

            const scheduleDiv = document.createElement('div');
            scheduleDiv.className = 'workout-routine-output';

            // Show appropriate number of days based on choice
            const renderedDays = routine.schedule.slice(0, days);

            renderedDays.forEach(day => {
                const dayCard = document.createElement('div');
                dayCard.className = 'day-card';
                
                let exerciseRows = '';
                day.exercises.forEach(ex => {
                    exerciseRows += `
                        <div class="exercise-row">
                            <span class="ex-name">${ex.name}</span>
                            <span class="ex-sets">${ex.sets}</span>
                        </div>
                    `;
                });

                dayCard.innerHTML = `
                    <div class="day-header">
                        <span class="day-name">${day.day}</span>
                        <span class="day-focus">${day.focus}</span>
                    </div>
                    <div class="exercise-rows">
                        ${exerciseRows}
                    </div>
                `;
                scheduleDiv.appendChild(dayCard);
            });

            workoutPlanOutput.appendChild(scheduleDiv);
        });
    }
});
