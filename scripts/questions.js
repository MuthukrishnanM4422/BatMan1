// questions.js - UPDATED WITH 150 RIDDLES (50 EASY, 50 MEDIUM, 50 HARD) - 25 SECONDS EACH

const riddlesAndBrainTeasers = [
    // ==================== EASY RIDDLES (1-50) ====================
    {
        text: "I have keys but open no doors. What am I?",
        options: ["Piano", "Keyboard", "Car key", "Locker"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "I follow you everywhere but disappear in the dark.",
        options: ["Cloud", "Shadow", "Air", "Smoke"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "You open me every morning but never read me.",
        options: ["Door", "Book", "Your eyes", "Newspaper"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "I can be cracked, told, and played.",
        options: ["Egg", "Joke", "Glass", "Stone"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "Which letter is always in the hospital?",
        options: ["H", "P", "E", "S"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What gets wetter as it dries?",
        options: ["Cloth", "Towel", "Soap", "Rain"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "Which room has no doors or windows?",
        options: ["Bathroom", "Hall", "Mushroom", "Boardroom"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has a face but no head?",
        options: ["Coin", "Clock", "Robot", "Bag"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has many stories but cannot speak?",
        options: ["Movie", "Building", "Library", "Magazine"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What kind of band never plays music?",
        options: ["Jazz band", "Rubber band", "Rock band", "Drum band"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What can travel around the world without moving?",
        options: ["Map", "Boat", "Stamp", "Rocket"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has legs but can't walk?",
        options: ["Human", "Table", "Robot", "Dog"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What gets bigger the more you take away?",
        options: ["Balloon", "Hole", "Cup", "Notebook"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has words but never speaks?",
        options: ["Letter", "Book", "Email", "Message"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has a neck but no head?",
        options: ["Bottle", "Guitar", "River", "Chair"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has ears but can't hear?",
        options: ["Human", "Cat", "Cornfield", "Plant"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What fruit always teases everyone?",
        options: ["Mango", "Banana", "Apple", "Orange"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What runs but never walks?",
        options: ["Human", "Clock", "Car", "Water"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What lives in the hospital but never gets sick?",
        options: ["Patient", "Pill bottle", "Nurse", "Doctor"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has teeth but can't bite?",
        options: ["Comb", "Zipper", "Saw", "All of the above"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What goes up but never comes down?",
        options: ["Smoke", "Age", "Balloon", "Price"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What needs an appointment but is not a doctor?",
        options: ["Calendar", "Boss", "Nurse", "Lunch"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What kind of tree fits in your hand?",
        options: ["Oak", "Apple", "Palm", "Neem"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What goes to bed with shoes on?",
        options: ["Athlete", "Horse", "Doctor", "Robot"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What comes down but never goes up?",
        options: ["Rain", "Salary", "Stairs", "Drone"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What building has the most stories?",
        options: ["Hospital", "Library", "Mall", "Apartment"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What is full of holes but still holds water?",
        options: ["Basket", "Sponge", "Net", "Cloth"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What never asks questions but gets answered?",
        options: ["Telephone", "Email", "WhatsApp", "TV"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What is always in front of you but can't be seen?",
        options: ["Air", "Future", "Ghost", "Sunlight"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What type of coat is always wet?",
        options: ["Raincoat", "Paint", "Fur coat", "Lab coat"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What likes to be heard but never talks?",
        options: ["Phone", "Alarm", "Horn", "Radio"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What flies without wings?",
        options: ["Rocket", "Bird", "Time", "Cloud"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What breaks if you say its name?",
        options: ["Trust", "Silence", "Glass", "Heart"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What kind of cup can't hold water?",
        options: ["Teacup", "Cupcake", "Mug", "Plastic cup"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What can you catch but not throw?",
        options: ["Ball", "Cold", "Frisbee", "Bottle"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has a heart but no beat?",
        options: ["Robot", "Artichoke", "Pencil", "Chair"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What comes once in a minute, twice in a moment?",
        options: ["Time", "M", "Lightning", "Chance"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has branches but no leaves?",
        options: ["Bank", "Tree", "Company", "Hospital"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has one eye but cannot see?",
        options: ["Cyclops", "Potato", "Needle", "Hurricane"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What food makes doctors rich?",
        options: ["Chips", "Pizza", "Apple", "Burger"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "Which doctor is always calm?",
        options: ["Surgeon", "Patient doctor", "Eye doctor", "Dentist"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What bed never sleeps?",
        options: ["Hospital bed", "Waterbed", "Riverbed", "Sofa"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What keys never open locks?",
        options: ["Monkey", "Keyboard", "Piano", "Car key"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What lights up a hospital but is not a bulb?",
        options: ["Medicine", "Nurse's smile", "X-ray", "Scanner"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What goes up and down but stays in the same place?",
        options: ["Fan", "Elevator", "Stairs", "Swing"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What falls every winter but never gets hurt?",
        options: ["Leaves", "Snow", "People", "Rain"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What has no life but can still die?",
        options: ["Battery", "Phone", "Laptop", "Plant"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What gets smaller each time you add something to it?",
        options: ["Water", "Sandwich", "Box", "Glass"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What doctor fixes websites?",
        options: ["Tech doctor", "URL-ologist", "IT surgeon", "Web nurse"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "easy"
    },
    {
        text: "What part of the office is always tired?",
        options: ["Chair", "Desk", "Keyboard", "Printer"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "easy"
    },

    // ==================== MEDIUM RIDDLES (51-100) ====================
    {
        text: "I come in many forms, but hospitals love me when I'm clean.",
        options: ["Bedsheet", "Hand sanitizer", "Mask", "Gloves"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I stay in a corner but travel the world.",
        options: ["Phone", "Pen", "Stamp", "Mouse"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I have cities but no people; roads but no cars.",
        options: ["Map", "Drawing", "Newspaper", "Game"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "Doctors use me to look inside you, but I'm not a window.",
        options: ["Flashlight", "X-ray", "Stethoscope", "MRI"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "People buy me to eat but never eat me.",
        options: ["Plate", "Napkin", "Fork", "Cup"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I can be long, short, loud, or soft; but doctors hate me when I'm missing.",
        options: ["Heartbeat", "Breath", "Voice", "Pulse"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What starts with P, ends with E, and has thousands of letters?",
        options: ["Phone", "Page", "Post office", "Pulse"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I can make you sick or heal you depending on how you use me.",
        options: ["Water", "Medicine", "Needle", "Air"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I have two hands but never wash them.",
        options: ["Clock", "Robot", "Wall clock", "Timer"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has a spine but no bones?",
        options: ["Human", "Fish", "Book", "Laptop"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I stay cold in the hospital even when it's hot.",
        options: ["Patient", "Ice pack", "AC", "Water bottle"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What disappears when you say its name?",
        options: ["Echo", "Silence", "Night", "Darkness"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "I have a bed but never sleep.",
        options: ["Hospital bed", "River", "Sofa", "Lake"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can fill a room but take no space?",
        options: ["Light", "Gas", "Voice", "Oxygen"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can run for years but never walks?",
        options: ["Fan", "Refrigerator", "Engine", "AC"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What do doctors always carry during exams?",
        options: ["Tools", "Gloves", "Patience", "Notebook"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has keys but no space?",
        options: ["Laptop", "Piano", "Keyboard", "Car"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What speaks all languages but never goes to school?",
        options: ["Google", "Translator", "AI", "Internet"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has a thousand needles but cannot sew?",
        options: ["Pine tree", "Cactus", "Medicine kit", "Needle box"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What room do ghosts avoid?",
        options: ["Bedroom", "Dark room", "Living room", "Hospital room"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has a ring but no finger?",
        options: ["Bell", "Phone", "Tree", "Clock"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What flies but stays in one place?",
        options: ["Bird", "Time", "Fan", "Cloud"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can you break without touching?",
        options: ["Heart", "Promise", "Glass", "Rules"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What falls but never breaks?",
        options: ["Rain", "Night", "Glass", "Cloud"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What breaks but never falls?",
        options: ["Day", "Cloud", "Stick", "Ice"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "Which doctor uses the most red color?",
        options: ["Dentist", "Heart doctor", "Blood specialist", "Eye doctor"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can you catch but not see?",
        options: ["Virus", "Wifi", "Cold", "Shadow"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What do you lose every time you stand up?",
        options: ["Balance", "Seat", "Weight", "Hair"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has a lock but no key?",
        options: ["Hair", "Door", "Safe", "Password"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What turns everything around but doesn't move?",
        options: ["Wheel", "Mirror", "Steering", "Fan"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has many needles but can't sew?",
        options: ["Pine tree", "Syringe box", "Sewing kit", "Office cactus"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What tastes better than it smells?",
        options: ["Tongue", "Ice cream", "Pizza", "Fruit"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has a bottom at the top?",
        options: ["Mountain", "Chair", "Leg", "Bottle"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What gets walked on but never a shoe?",
        options: ["Carpet", "Floor", "Road", "Grass"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can you serve but not eat?",
        options: ["Tennis ball", "Food", "Water", "Coffee"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can you hold but not touch?",
        options: ["Air", "Time", "Conversation", "Future"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has lots of eyes but cannot see?",
        options: ["Potato", "Spider", "Camera", "Fish"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can't talk but replies when spoken to?",
        options: ["Phone", "Robot", "Echo", "Laptop"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "Doctors love it when it's high, but patients don't.",
        options: ["Salary", "Hemoglobin", "Temperature", "BP"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What do you call a nurse who loves drawing?",
        options: ["Art nurse", "Sketch nurse", "Drawing blood", "Ink nurse"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What comes before the doctor arrives?",
        options: ["Waiting", "Report", "Medicine", "Nurse"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What's the most tired part of a computer?",
        options: ["Mouse", "Screen", "Keyboard", "CPU"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What stops working after you say its name?",
        options: ["Answer", "Silence", "Program", "Echo"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What lives only when it dies?",
        options: ["Battery", "Bulb", "Fire", "Coal"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What can you break with one word?",
        options: ["Trust", "Glass", "Heart", "Silence"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What day do hospitals fear the most?",
        options: ["Monday", "Sunday", "Discharge day", "Saturday"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What goes up empty but comes down full?",
        options: ["Balloon", "Elevator", "Lung", "Cloud"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has an army but no war?",
        options: ["Ant colony", "Army toy", "Planet", "School"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "A doctor has it, a nurse uses it, a patient needs it.",
        options: ["Bed", "Prescription", "ID card", "Report"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "medium"
    },
    {
        text: "What has stripes but no clothes?",
        options: ["Zebra", "Tiger", "Zebra crossing", "Cloth"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "medium"
    },

    // ==================== HARD RIDDLES (101-150) ====================
    {
        text: "I hold patient history, lab reports, allergies, and billing — but one wrong click and I freeze for 10 minutes.",
        options: ["MRI machine", "EHR system", "Blood pressure monitor", "Pharmacy counter"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I make money only when people fall sick, and everyone blames me when they read the fine print.",
        options: ["Doctor", "Insurance company", "Hospital admin", "Pharmacy"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Doctors read me, nurses write in me, patients never understand me.",
        options: ["Lab results", "Doctor's handwriting", "X-ray image", "Insurance codes"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I beep at 2 AM, scare nurses, and always stop working when a doctor walks in.",
        options: ["Heart monitor", "Infusion pump", "Ventilator", "Patient call bell"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I'm a patient's enemy and a hospital's best friend.",
        options: ["Pain", "Admission slip", "Medical bill", "Insurance rejection"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Everyone wants me approved, but no one knows how I'm approved.",
        options: ["Surgery code", "Prior authorization", "Test report", "Clinical note"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I diagnose everyone without medical school.",
        options: ["Dr. Google", "Nurse", "Therapist", "Insurance app"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am the 'master key' doctors use but patients aren't allowed to see.",
        options: ["ICD code", "Insurance card", "Badge", "Records key"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "You can't see me, but if you forget me, you can't get treated.",
        options: ["Allergy list", "Appointment number", "Authorization code", "Symptoms"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I happen when the patient says 'I feel fine' but the bill says otherwise.",
        options: ["Follow-up", "Final diagnosis", "Surprise billing", "Re-admission"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I tell when a patient came, but not why they overslept.",
        options: ["Registration time", "Attendance log", "EHR timestamp", "Nursing note"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am a test patients fear more than needles.",
        options: ["MRI scan", "Insurance eligibility check", "Blood test", "ECG"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Doctors hate typing, nurses hate reading, but both blame me.",
        options: ["Clinical notes", "Prescription", "EHR audit trail", "Shift schedule"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I make patients wait and doctors rush.",
        options: ["Appointment slot", "Waiting room", "Triage", "Billing counter"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I expose secrets, capture bones, and never lie.",
        options: ["CT scan", "MRI", "Ultrasound", "X-ray"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Hospitals save lives; I save data — usually.",
        options: ["Cloud backup", "EHR", "PACS", "Hospital server"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Doctors avoid me, patients fear me, admins love me.",
        options: ["Audit", "Shift change", "Billing", "Medication chart"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I exist only to reject claims.",
        options: ["Insurance rep", "Adjudication system", "Medical coder", "Appeal letter"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "A patient's mistake creates me; a coder fixes me; a payer denies me.",
        options: ["Claim", "Visit note", "CPT code", "Surgery list"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am printed, signed, scanned, uploaded, lost, and reuploaded.",
        options: ["Consent form", "Medical file", "Lab sheet", "Pharmacy order"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am sent by managers at 5:59 PM on a Friday.",
        options: ["Reminder", "Appreciation", "Meeting invite", "Work for Monday"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I make noise only when the meeting ends.",
        options: ["Keyboard", "Coffee machine", "Brain", "Slack notification"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "Everyone uses me, but no one reads me fully.",
        options: ["Company policy PDF", "Email thread", "HR announcement", "PPT slides"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I exist to remind people of things they still won't do.",
        options: ["Calendar", "Notepad", "Manager", "Alarm"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am hot during breaks and cold during work.",
        options: ["Tea", "Office gossip", "AC", "Lunch box"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I'm full during appraisal time and empty during lunch.",
        options: ["HR room", "Meeting room", "Cafeteria", "Parking"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am created by employees, reviewed by managers, ignored by everyone.",
        options: ["Documentation", "Bug report", "Suggestion box", "Minutes of meeting"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I keep employees awake more than coffee.",
        options: ["Deadlines", "Slack pings", "Manager's 'urgent'", "Night shift"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I look long, feel short, and disappear in a second.",
        options: ["Weekend", "Tea break", "Meeting", "Salary day"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I'm asked in every meeting but answered by none.",
        options: ["'Any questions?'", "'Are we aligned?'", "'Next steps?'", "'Where's the PPT?'"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I reveal the truth only when you close all tabs.",
        options: ["Task list", "Performance", "Workload", "Laptop fan"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I start small, grow big, and explode at deadlines.",
        options: ["Task", "Bug", "Project", "Stress"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I travel without moving.",
        options: ["Email", "USB", "Manager's rumor", "Wi-Fi"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I control meetings without saying a word.",
        options: ["Clock", "Boss", "Projector", "Coffee"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I exist in every office but nobody knows who started me.",
        options: ["Gossip", "WhatsApp group", "HR rule", "Meeting"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am updated daily but still outdated.",
        options: ["Work plan", "Attendance", "Project status", "HR portal"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I change every year but still disappoint everyone.",
        options: ["Salary", "Appraisal rating", "Bonus", "Holidays"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I happen when managers say '2 minutes'.",
        options: ["Delay", "Break", "30-minute speech", "Lecture"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I appear when internet disappears.",
        options: ["Productivity", "Panic", "Offline work", "Tea break"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I grow if ignored and shrink when shared.",
        options: ["Stress", "Email", "Notification", "To-do list"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "More of me makes things darker.",
        options: ["Shadow", "Light", "Ink", "Cloud"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I speak without a mouth and repeat without learning.",
        options: ["Echo", "AI bot", "Human", "Parrot"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I turn everything around but change nothing.",
        options: ["Mirror", "Wheel", "Clock", "Opinion"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I run but never move.",
        options: ["Time", "Software", "River", "Blood"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "The more you use me, the faster I disappear.",
        options: ["Time", "Eraser", "Battery", "Patience"],
        correctAnswer: 2,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I break before you use me.",
        options: ["Egg", "Record", "Heart", "Pencil"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I am always ahead but never seen.",
        options: ["Future", "Light", "Hope", "Deadline"],
        correctAnswer: 0,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "You can't touch me, but I can kill your productivity.",
        options: ["Idea", "Noise", "Overthinking", "Wi-Fi"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I can fly without wings and cry without eyes.",
        options: ["Rain cloud", "Imagination", "Time", "Storm"],
        correctAnswer: 3,
        timeLimit: 25,
        difficulty: "hard"
    },
    {
        text: "I grow by eating numbers.",
        options: ["Calculator", "Spreadsheet", "Password", "Budget"],
        correctAnswer: 1,
        timeLimit: 25,
        difficulty: "hard"
    }
];

// Function to load riddles by difficulty
function loadRiddlesByDifficulty(difficulty) {
    if (typeof admin !== 'undefined' && admin.currentGame) {
        const filteredRiddles = riddlesAndBrainTeasers.filter(q => q.difficulty === difficulty);
        
        if (filteredRiddles.length === 0) {
            alert(`No ${difficulty} riddles found!`);
            return;
        }
        
        // Clear existing questions
        admin.questions = [];
        
        // Add filtered riddles
        filteredRiddles.forEach((question, index) => {
            admin.questions.push({
                id: `${difficulty}_riddle_${Date.now()}_${index}`,
                text: question.text,
                options: question.options,
                correctAnswer: question.correctAnswer,
                timeLimit: question.timeLimit,
                added: Date.now(),
                difficulty: question.difficulty
            });
        });
        
        // Update Firebase
        window.sharedStorage.updateData(`games/${admin.currentGame.pin}`, {
            questions: admin.questions
        });
        
        // Update display
        admin.updateQuestionsDisplay();
        
        alert(`✅ Loaded ${filteredRiddles.length} ${difficulty} riddles! (25 seconds each)`);
        console.log(`🧩 Loaded ${filteredRiddles.length} ${difficulty} riddles with 25-second timers`);
    } else {
        alert('Please create a game first before loading riddles.');
    }
}

// Function to load all riddles
function loadAllRiddles() {
    if (typeof admin !== 'undefined' && admin.currentGame) {
        // Clear existing questions
        admin.questions = [];
        
        // Add all riddles
        riddlesAndBrainTeasers.forEach((question, index) => {
            admin.questions.push({
                id: `riddle_${Date.now()}_${index}`,
                text: question.text,
                options: question.options,
                correctAnswer: question.correctAnswer,
                timeLimit: question.timeLimit,
                added: Date.now(),
                difficulty: question.difficulty
            });
        });
        
        // Update Firebase
        window.sharedStorage.updateData(`games/${admin.currentGame.pin}`, {
            questions: admin.questions
        });
        
        // Update display
        admin.updateQuestionsDisplay();
        
        alert(`✅ Loaded ${riddlesAndBrainTeasers.length} riddles (Easy: 50, Medium: 50, Hard: 50)! (25 seconds each)`);
        console.log(`🧩 Loaded ${riddlesAndBrainTeasers.length} riddles with 25-second timers`);
    } else {
        alert('Please create a game first before loading riddles.');
    }
}

// Function to load riddles into the admin interface (backward compatibility)
function loadRiddlesAndBrainTeasers() {
    loadAllRiddles();
}

// Alias function for backward compatibility
function loadPredefinedQuestions() {
    loadAllRiddles();
}

// Make functions globally available
window.loadRiddlesAndBrainTeasers = loadRiddlesAndBrainTeasers;
window.loadPredefinedQuestions = loadPredefinedQuestions;
window.loadAllRiddles = loadAllRiddles;
window.loadEasyRiddles = () => loadRiddlesByDifficulty('easy');
window.loadMediumRiddles = () => loadRiddlesByDifficulty('medium');
window.loadHardRiddles = () => loadRiddlesByDifficulty('hard');