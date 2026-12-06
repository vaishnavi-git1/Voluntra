export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands",
  "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export const CITIES_BY_STATE: Record<string, string[]> = {
  "Andhra Pradesh": ["Amaravati", "Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat"],
  Assam: ["Dispur", "Guwahati", "Dibrugarh", "Silchar"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"],
  Chhattisgarh: ["Raipur", "Bilaspur", "Durg", "Bhilai"],
  Goa: ["Panaji", "Margao", "Vasco da Gama"],
  Gujarat: ["Gandhinagar", "Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  Haryana: ["Chandigarh", "Gurugram", "Faridabad", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Mandi", "Solan"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Chhatrapati Sambhajinagar"],
  Manipur: ["Imphal", "Thoubal", "Churachandpur"],
  Meghalaya: ["Shillong", "Tura", "Jowai"],
  Mizoram: ["Aizawl", "Lunglei", "Champhai"],
  Nagaland: ["Kohima", "Dimapur", "Mokokchung"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur"],
  Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"],
  Sikkim: ["Gangtok", "Namchi", "Gyalshing"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli"],
  Telangana: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Nalgonda"],
  Tripura: ["Agartala", "Udaipur", "Dharmanagar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi", "Agra", "Prayagraj"],
  Uttarakhand: ["Dehradun", "Haridwar", "Haldwani", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Siliguri", "Durgapur"],
  "Andaman and Nicobar Islands": ["Sri Vijaya Puram", "Diglipur"],
  Chandigarh: ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Silvassa"],
  Delhi: ["New Delhi", "Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti", "Agatti"],
  Puducherry: ["Puducherry", "Karaikal"],
};

export const ORGANIZATION_TYPES = [
  "NGO", "Government School", "Private School", "College", "University",
  "Rural Education Center", "Community Learning Center", "Charitable Trust",
  "Nonprofit Organization", "Community Organization", "Charity", "Skill Development Center", "Other",
] as const;

export const SKILL_GROUPS = [
  ["Academics and Education", ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Social Studies", "History", "Geography", "Primary Education", "Exam Preparation"]],
  ["Computers and Technology", ["Basic Computer Training", "MS Office", "Programming", "Web Development", "Artificial Intelligence", "Data Science", "Graphic Design", "Video Editing", "Digital Literacy"]],
  ["Languages and Communication", ["Spoken English", "Hindi", "Telugu", "Public Speaking", "Communication Skills", "Creative Writing", "Storytelling"]],
  ["Arts and Creativity", ["Drawing", "Painting", "Crafts", "Photography", "Theatre", "Design"]],
  ["Music and Dance", ["Singing", "Instrumental Music", "Classical Dance", "Western Dance", "Folk Dance"]],
  ["Sports and Fitness", ["Cricket", "Football", "Badminton", "Basketball", "Volleyball", "Yoga", "Chess", "Athletics"]],
  ["Career and Professional Skills", ["Career Guidance", "Resume Building", "Interview Preparation", "Entrepreneurship", "Financial Literacy", "Leadership"]],
  ["Life Skills and Personal Development", ["Time Management", "Confidence Building", "Teamwork", "Problem Solving", "Mentoring"]],
  ["Community and Social Activities", ["Environmental Awareness", "Community Outreach", "Event Management", "Sustainability Education", "Social Awareness"]],
] as const;

export const CANONICAL_SKILLS_BY_CATEGORY: Record<string, ReadonlySet<string>> = Object.fromEntries(
  SKILL_GROUPS.map(([category, skills]) => [category, new Set<string>(skills)]),
);

export function isCanonicalSkill(category: string, skill: string) {
  return CANONICAL_SKILLS_BY_CATEGORY[category]?.has(skill) ?? false;
}

export const OTHER_SKILL_OPTION = "Other";
