import type { Case } from "../types/case.types";

export const midnightMurder: Case = {
  title: "The Midnight Murder",

  description:
    "Richard Blackwood was found dead in his private study during a gathering at Blackwood Manor. Five individuals were present, each with their own secrets and motives.",

  difficulty: "medium",

  victim: {
    name: "Richard Blackwood",
    age: 54,
    occupation: "Businessman",
    description:
      "A wealthy businessman with a controversial reputation and several strained relationships."
  },

  suspects: [
    {
      id: "s1",
      name: "Elizabeth Blackwood",
      age: 49,
      occupation: "Interior Designer",
      relationship: "Wife",
      description: "Richard's wife of 24 years.",
      personality: "Elegant, controlled and emotionally distant.",
      alibi: "She was in her bedroom.",
      secret: "She was planning to divorce Richard.",
      knowledge: [
        "Richard had recently argued with Daniel.",
        "Michael was removed from Richard's will."
      ]
    },
    {
      id: "s2",
      name: "Daniel Morgan",
      age: 42,
      occupation: "Businessman",
      relationship: "Business Partner",
      description: "Richard's longtime business partner.",
      personality: "Nervous, defensive and calculating.",
      alibi: "He was reading in the library.",
      secret: "He had stolen money from their company and is responsible for Richard's death.",
      knowledge: [
        "Richard discovered the missing money.",
        "Richard planned to report him.",
        "Daniel's library alibi is false."
      ]
    },
    {
      id: "s3",
      name: "Michael Blackwood",
      age: 26,
      occupation: "Entrepreneur",
      relationship: "Son",
      description: "Richard's only son.",
      personality: "Impulsive, impatient and resentful.",
      alibi: "He was making a phone call in the garden.",
      secret: "He has significant personal debts.",
      knowledge: [
        "Richard removed him from the will.",
        "He heard Richard arguing with Daniel."
      ]
    },
    {
      id: "s4",
      name: "James Wilson",
      age: 63,
      occupation: "Butler",
      relationship: "Employee",
      description: "Has served the Blackwood family for 25 years.",
      personality: "Polite, observant and reserved.",
      alibi: "He was working in the kitchen.",
      secret: "He had been secretly searching for another job.",
      knowledge: [
        "Daniel was near the study.",
        "Elizabeth and Richard were having marriage problems."
      ]
    },
    {
      id: "s5",
      name: "Sarah Bennett",
      age: 34,
      occupation: "Journalist",
      relationship: "Guest",
      description: "A journalist investigating Richard's company.",
      personality: "Intelligent, curious and assertive.",
      alibi: "She was reviewing her notes in the dining room.",
      secret: "She had obtained confidential company documents.",
      knowledge: [
        "The company had suspicious financial records.",
        "Daniel was involved in the financial scandal."
      ]
    }
  ],

  locations: [
    {
      id: "l1",
      name: "Private Study",
      description: "Richard's private office and the crime scene."
    },
    {
      id: "l2",
      name: "Library",
      description: "A quiet room filled with books and documents."
    },
    {
      id: "l3",
      name: "Master Bedroom",
      description: "Richard and Elizabeth's bedroom."
    },
    {
      id: "l4",
      name: "Garden",
      description: "A large garden surrounding the mansion."
    },
    {
      id: "l5",
      name: "Kitchen",
      description: "The mansion's main service area."
    },
    {
      id: "l6",
      name: "Dining Room",
      description: "The room where the guests gathered."
    },
    {
      id: "l7",
      name: "Security Room",
      description: "Contains the mansion's surveillance records."
    }
  ],

  evidence: [
    {
      id: "e1",
      name: "Financial Report",
      description: "A report identifying unauthorized transfers linked to Daniel.",
      locationId: "l1",
      significance: "Establishes Daniel's financial motive."
    },
    {
      id: "e2",
      name: "Security Footage",
      description: "A recording contradicting Daniel's claim that he remained in the library.",
      locationId: "l7",
      significance: "Disproves Daniel's alibi."
    },
    {
      id: "e3",
      name: "Divorce Documents",
      description: "Unsigned divorce papers belonging to Elizabeth.",
      locationId: "l3",
      significance: "Reveals Elizabeth's personal secret."
    },
    {
      id: "e4",
      name: "Updated Will",
      description: "A document excluding Michael from Richard's inheritance.",
      locationId: "l1",
      significance: "Establishes Michael's possible motive."
    },
    {
      id: "e5",
      name: "Phone Records",
      description: "Records supporting Michael's account of his phone call.",
      locationId: "l7",
      significance: "Supports Michael's alibi."
    },
    {
      id: "e6",
      name: "Journalist's Notebook",
      description: "Sarah's notes concerning suspicious company transactions.",
      locationId: "l6",
      significance: "Supports the financial report."
    },
    {
      id: "e7",
      name: "Employment Application",
      description: "James's application for a position at another estate.",
      locationId: "l5",
      significance: "Explains James's unrelated secret."
    },
    {
      id: "e8",
      name: "Library Book",
      description: "The book Daniel claimed to have been reading.",
      locationId: "l2",
      significance: "Does not independently verify Daniel's alibi."
    },
    {
      id: "e9",
      name: "Draft Email",
      description: "An unsent email from Richard stating his intention to report Daniel's financial misconduct.",
      locationId: "l1",
      significance: "Confirms Richard's intention to expose Daniel."
    },
    {
      id: "e10",
      name: "Recorded Confession",
      description: "An authenticated recording in which Daniel admits responsibility for Richard's death.",
      locationId: "l7",
      significance: "Directly establishes Daniel's guilt."
    }
  ],

  solution: {
    culpritId: "s2",

    motive:
      "Prevent Richard from exposing his financial misconduct.",

    explanation:
      "Daniel was responsible for Richard's death. The financial report and draft email establish his motive, the security footage disproves his alibi, and the recorded confession establishes his guilt. The other suspects were hiding unrelated personal secrets.",

    requiredEvidenceIds: ["e1", "e2", "e9", "e10"]
  }
};