const caseRecords = [
  {
    "input": {
      "statement": "I did not leave the library after 6:00 p.m.",
      "evidence": "At 6:20 p.m., a camera recorded this witness leaving the library."
    },
    "response": {
      "verdict": "Direct contradiction",
      "explanation": "The witness says they did not leave after 6:00 p.m. The camera recorded that same witness leaving twenty minutes later.",
      "question": "Can you walk me through your departure from the library?",
      "statementQuote": "did not leave the library after 6:00 p.m.",
      "evidenceQuote": "this witness leaving the library"
    }
  },
  {
    "input": {
      "statement": "I did not leave the library after 6:00 p.m.",
      "evidence": "At 6:20 p.m., a camera recorded an unidentified person leaving the library."
    },
    "response": {
      "verdict": "Inconclusive",
      "explanation": "The footage shows someone leaving at 6:20 p.m. The person is unidentified, so the footage cannot establish whether the witness left.",
      "question": "What do you remember about the person in the footage?",
      "statementQuote": "did not leave the library",
      "evidenceQuote": "an unidentified person"
    }
  },
  {
    "input": {
      "statement": "I left the library at 6:20 p.m.",
      "evidence": "At 6:20 p.m., a camera recorded this witness leaving the library."
    },
    "response": {
      "verdict": "Evidence supports the statement",
      "explanation": "Both accounts place the same witness at the library exit at 6:20 p.m.",
      "question": "Where did you go after leaving the library?",
      "statementQuote": "left the library at 6:20 p.m.",
      "evidenceQuote": "At 6:20 p.m., a camera recorded this witness leaving the library."
    }
  }
];
