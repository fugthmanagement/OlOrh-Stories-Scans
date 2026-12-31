// Story style categories. The compiler and GOAP read these to decide cast clothing, sets and effects.
export const storyStyles={
"modern-hunter":{label:"Modern Hunter Manhwa",era:"modern",genre:"hunter",kits:["city-street","guild-office","dungeon-gate"],outfits:["suit","casual","uniform"],places:{}},
"murim":{label:"Martial Arts / Murim",era:"ancient",genre:"wuxia",kits:["sect-courtyard","bandit-hideout","bamboo-forest"],outfits:["robe"],places:{}},
"medieval-fantasy":{label:"Medieval Fantasy",era:"medieval",genre:"medieval-fantasy",kits:["throne-hall","war-camp","ruins"],outfits:["knight","medieval-tunic","royal"],places:{}},
"apocalypse":{label:"Apocalypse",era:"modern",genre:"apocalypse",kits:["ruins","war-camp","dungeon-gate"],outfits:["casual","uniform"],places:{}},
"school-life":{label:"School / Slice of Life",era:"modern",genre:"school-life",kits:["classroom","city-street"],outfits:["school","casual"],places:{}},
"sci-fi":{label:"Science Fiction",era:"futuristic",genre:"science-fiction",kits:["command-center"],outfits:["space-suit","uniform"],places:{}}
};
export const storyStyleFor={maelstory:"modern-hunter",beginning:"modern-hunter",worlds_after:"apocalypse",constellations_daily_life:"school-life"};
