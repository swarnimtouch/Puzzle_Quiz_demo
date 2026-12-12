/* =========================================================
   CENTRAL CONFIG — Client branding, photo & quiz questions
   ========================================================= */
window.APP_CONFIG = {
  brandTitle: "AQUAQUEST",
  brandSubtitle: "INTERACTIVE MARITIME ZONE",

  // Kiosk mode: 60 seconds inactivity ke baad Home screen par reset hoga (0 = disable)
  idleResetSeconds: 60,

  // Client ki apni photo lagani ho toh yahan path dein, e.g. "assets/ship.jpg"
  // Null rakhne par built-in HD Maritime Artwork use hoga.
  customPuzzleImage: "assets/nature.jpg",

  // Assets folder ki images list — har baar random image load hogi (fallback: default artwork)
  puzzleImages: [
    "assets/animal.webp",
    "assets/boat.jpg",
    "assets/jungle.jpg",
    "assets/nature.jpg"
  ],

  // Puzzle difficulty presets (grid size + countdown time limit in seconds)
  puzzleModes: {
    easy: { label: "Easy", grid: 3, timeLimitSeconds: 120 },
    medium: { label: "Medium", grid: 4, timeLimitSeconds: 180 },
    hard: { label: "Hard", grid: 5, timeLimitSeconds: 240 }
  },

  // Quiz difficulty presets with graded questions + time limit in seconds
  quizModes: {
    easy: {
      label: "Easy",
      timeLimitSeconds: 90,
      questions: [
        {
          question: "What is the standard unit used to measure a ship's speed at sea?",
          options: ["Kilometres per hour", "Knots", "Fathoms", "Leagues"],
          correctIndex: 1,
          fact: "1 knot equals 1 nautical mile per hour (approx. 1.852 km/h)."
        },
        {
          question: "Which side of a ship is called the 'Starboard' side when facing forward?",
          options: ["Left side", "Back side", "Right side", "Lower deck"],
          correctIndex: 2,
          fact: "Port is the left side (red light) and Starboard is the right side (green light)."
        },
        {
          question: "What type of vessel helps guide and push large cargo ships safely into harbour?",
          options: ["Catamaran", "Tugboat", "Submarine", "Hovercraft"],
          correctIndex: 1,
          fact: "Despite their compact size, modern tugboats pack massive engine torque."
        },
        {
          question: "Approximately what percentage of global trade by volume travels by sea?",
          options: ["Around 35%", "Around 50%", "Over 80%", "Around 20%"],
          correctIndex: 2,
          fact: "Maritime shipping carries over 80% of world merchandise trade."
        },
        {
          question: "What coastal tower uses a bright beam of light to warn ships away from hazards?",
          options: ["Watchtower", "Lighthouse", "Signal mast", "Radar buoy"],
          correctIndex: 1,
          fact: "Lighthouses have guided sailors safely past rocky coastlines for centuries."
        }
      ]
    },
    medium: {
      label: "Medium",
      timeLimitSeconds: 75,
      questions: [
        {
          question: "Which major Indian port is located in Kutch, Gujarat and known as Deendayal Port?",
          options: ["Kandla Port", "Mormugao Port", "Paradip Port", "Ennore Port"],
          correctIndex: 0,
          fact: "Kandla (Deendayal Port) is one of India's largest and busiest cargo-handling ports."
        },
        {
          question: "What colour navigation light is displayed on a ship's Port (left) side at night?",
          options: ["Green", "White", "Red", "Amber"],
          correctIndex: 2,
          fact: "Port side shows a red light while Starboard shows a green light to prevent collisions."
        },
        {
          question: "Which artificial waterway connects the Mediterranean Sea directly to the Red Sea?",
          options: ["Panama Canal", "Suez Canal", "Kiel Canal", "Corinth Canal"],
          correctIndex: 1,
          fact: "The Suez Canal saves ships thousands of kilometres around Africa."
        },
        {
          question: "Which instrument measures atmospheric pressure at sea to help forecast approaching storms?",
          options: ["Sextant", "Barometer", "Anemometer", "Chronometer"],
          correctIndex: 1,
          fact: "A sudden drop in barometric pressure often signals an incoming marine storm."
        },
        {
          question: "What is the 'Plimsoll line' painted on the hull of a merchant ship used for?",
          options: ["Measuring speed", "Showing maximum safe loading depth", "Marking anchor weight", "Indicating fuel level"],
          correctIndex: 1,
          fact: "Named after Samuel Plimsoll, it prevents ships from being dangerously overloaded."
        }
      ]
    },
    hard: {
      label: "Hard",
      timeLimitSeconds: 60,
      questions: [
        {
          question: "Which UN specialized agency regulates international shipping safety and marine pollution?",
          options: ["UNESCO", "International Maritime Organization (IMO)", "World Trade Organization", "UNCLOS Council"],
          correctIndex: 1,
          fact: "Headquartered in London, the IMO sets global standards for ship safety and clean seas."
        },
        {
          question: "What is the exact international standard length of 1 nautical mile?",
          options: ["1,609 metres", "1,852 metres", "2,000 metres", "1,760 metres"],
          correctIndex: 1,
          fact: "1 nautical mile is defined as exactly 1,852 metres, based on one minute of latitude."
        },
        {
          question: "Which strategic strait between the Malay Peninsula and Sumatra is one of the world's busiest shipping lanes?",
          options: ["Strait of Hormuz", "Strait of Malacca", "Bering Strait", "Strait of Gibraltar"],
          correctIndex: 1,
          fact: "Over a quarter of all traded goods by sea pass through the Strait of Malacca."
        },
        {
          question: "What is the main structural backbone running along the bottom centreline of a ship's hull?",
          options: ["Gunwale", "Bulkhead", "Keel", "Forecastle"],
          correctIndex: 2,
          fact: "The keel supports the ship's hull structure and helps stabilize the vessel in water."
        },
        {
          question: "Which international maritime treaty, first adopted after the 1912 Titanic disaster, governs ship safety?",
          options: ["MARPOL", "SOLAS", "STCW", "COLREGs"],
          correctIndex: 1,
          fact: "SOLAS (Safety of Life at Sea) is the most important international treaty for merchant ship safety."
        }
      ]
    }
  }
};